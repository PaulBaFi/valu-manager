import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

import type { LinkCustomerAccountInput } from "../schemas/link-customer-account.schema";
import type {
  CustomerAccountCandidate,
  CustomerAccountLinkData,
} from "../types/customer-account.types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const AUTH_PAGE_SIZE = 100;

interface ProfileRecord {
  id: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  is_active: boolean;
}

interface UserRoleRecord {
  user_id: string;
  role_id: string;
}

interface RoleRecord {
  id: string;
  code: string;
}

function mapAccount(
  user: {
    id: string;
    email?: string;
    phone?: string;
    email_confirmed_at?: string;
    created_at: string;
  },
  profile: ProfileRecord,
): CustomerAccountCandidate {
  return {
    id: user.id,
    email: user.email ?? user.phone ?? "Cuenta sin correo",
    firstName: profile.first_name ?? "",
    lastName: profile.last_name ?? "",
    phone: profile.phone,
    emailConfirmedAt: user.email_confirmed_at ?? null,
    createdAt: user.created_at,
  };
}

export async function getCustomerAccountLinkData(
  customerId: string,
): Promise<CustomerAccountLinkData | null> {
  await requirePermission("customers.manage");

  if (!UUID_REGEX.test(customerId)) {
    return null;
  }

  const admin = createAdminClient();

  const { data: customer, error: customerError } = await admin
    .from("customers")
    .select("id, first_name, last_name, email, profile_id, is_active")
    .eq("id", customerId)
    .is("deleted_at", null)
    .maybeSingle();

  if (customerError) {
    throw new Error("No se pudo consultar el cliente.");
  }

  if (!customer) {
    return null;
  }

  const authUsers: CustomerAccountCandidate[] = [];
  let authPage = 1;

  while (true) {
    const { data, error } = await admin.auth.admin.listUsers({
      page: authPage,
      perPage: AUTH_PAGE_SIZE,
    });

    if (error) {
      throw new Error("No se pudieron consultar las cuentas de usuario.");
    }

    const users = data.users;

    if (users.length === 0) {
      break;
    }

    const userIds = users.map((user) => user.id);

    const { data: profiles, error: profilesError } = await admin
      .from("profiles")
      .select("id, first_name, last_name, phone, is_active")
      .in("id", userIds);

    if (profilesError) {
      throw new Error("No se pudieron consultar los perfiles.");
    }

    const profileMap = new Map(
      ((profiles ?? []) as ProfileRecord[]).map((profile) => [
        profile.id,
        profile,
      ]),
    );

    const { data: assignments, error: assignmentsError } = await admin
      .from("user_roles")
      .select("user_id, role_id")
      .in("user_id", userIds);

    if (assignmentsError) {
      throw new Error("No se pudieron verificar los roles de las cuentas.");
    }

    const roleIds = [
      ...new Set(
        ((assignments ?? []) as UserRoleRecord[]).map(
          (assignment) => assignment.role_id,
        ),
      ),
    ];

    let customerRoleIds = new Set<string>();

    if (roleIds.length > 0) {
      const { data: roles, error: rolesError } = await admin
        .from("roles")
        .select("id, code")
        .in("id", roleIds)
        .eq("code", "customer");

      if (rolesError) {
        throw new Error("No se pudo verificar el rol de cliente.");
      }

      customerRoleIds = new Set(
        ((roles ?? []) as RoleRecord[]).map((role) => role.id),
      );
    }

    const customerUserIds = new Set(
      ((assignments ?? []) as UserRoleRecord[])
        .filter((assignment) => customerRoleIds.has(assignment.role_id))
        .map((assignment) => assignment.user_id),
    );

    for (const user of users) {
      const profile = profileMap.get(user.id);

      if (!profile || !profile.is_active || !customerUserIds.has(user.id)) {
        continue;
      }

      authUsers.push(mapAccount(user, profile));
    }

    if (users.length < AUTH_PAGE_SIZE) {
      break;
    }

    authPage += 1;
  }

  // Obtener los perfiles que ya pertenecen a otros registros de clientes.
  const { data: linkedCustomers, error: linkedError } = await admin
    .from("customers")
    .select("id, profile_id")
    .not("profile_id", "is", null);

  if (linkedError) {
    throw new Error("No se pudieron verificar las cuentas vinculadas.");
  }

  const linkedProfileIds = new Set(
    (linkedCustomers ?? [])
      .filter((item) => item.id !== customer.id)
      .map((item) => item.profile_id)
      .filter((id): id is string => Boolean(id)),
  );

  const linkedAccount =
    authUsers.find((account) => account.id === customer.profile_id) ?? null;

  const availableAccounts = authUsers
    .filter(
      (account) =>
        !linkedProfileIds.has(account.id) && account.id !== customer.profile_id,
    )
    .sort((a, b) =>
      `${a.firstName} ${a.lastName}`.localeCompare(
        `${b.firstName} ${b.lastName}`,
        "es",
      ),
    );

  return {
    customer,
    linkedAccount,
    availableAccounts,
  };
}

export async function linkCustomerAccount(
  input: LinkCustomerAccountInput,
): Promise<void> {
  await requirePermission("customers.manage");

  if (
    !UUID_REGEX.test(input.customer_id) ||
    !UUID_REGEX.test(input.profile_id)
  ) {
    throw new Error("Los datos de la asociación no son válidos.");
  }

  const admin = createAdminClient();

  const { data: customer, error: customerError } = await admin
    .from("customers")
    .select("id, profile_id")
    .eq("id", input.customer_id)
    .is("deleted_at", null)
    .maybeSingle();

  if (customerError) {
    throw new Error("No se pudo verificar el cliente.");
  }

  if (!customer) {
    throw new Error("El cliente no existe o ya no está disponible.");
  }

  if (customer.profile_id) {
    throw new Error("Este cliente ya tiene una cuenta vinculada.");
  }

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("id, is_active")
    .eq("id", input.profile_id)
    .maybeSingle();

  if (profileError) {
    throw new Error("No se pudo verificar el perfil seleccionado.");
  }

  if (!profile || !profile.is_active) {
    throw new Error("La cuenta seleccionada no existe o está desactivada.");
  }

  const { data: customerRole, error: roleError } = await admin
    .from("roles")
    .select("id")
    .eq("code", "customer")
    .single();

  if (roleError || !customerRole) {
    throw new Error("No se pudo verificar el rol de cliente.");
  }

  const { data: assignment, error: assignmentError } = await admin
    .from("user_roles")
    .select("user_id")
    .eq("user_id", input.profile_id)
    .eq("role_id", customerRole.id)
    .maybeSingle();

  if (assignmentError) {
    throw new Error("No se pudo verificar el rol de la cuenta.");
  }

  if (!assignment) {
    throw new Error("La cuenta seleccionada no tiene el rol de cliente.");
  }

  const { data: existingLink, error: existingLinkError } = await admin
    .from("customers")
    .select("id")
    .eq("profile_id", input.profile_id)
    .maybeSingle();

  if (existingLinkError) {
    throw new Error("No se pudo comprobar si la cuenta ya está vinculada.");
  }

  if (existingLink) {
    throw new Error("Esta cuenta ya está vinculada a otro cliente.");
  }

  const { data: updatedCustomer, error: updateError } = await admin
    .from("customers")
    .update({
      profile_id: input.profile_id,
    })
    .eq("id", input.customer_id)
    .is("deleted_at", null)
    .is("profile_id", null)
    .select("id")
    .maybeSingle();

  if (updateError) {
    if (updateError.code === "23505") {
      throw new Error("Esta cuenta ya está vinculada a otro cliente.");
    }

    throw new Error("No se pudo vincular la cuenta al cliente.");
  }

  if (!updatedCustomer) {
    throw new Error(
      "El cliente ya fue modificado. Actualiza la página e inténtalo nuevamente.",
    );
  }
}
