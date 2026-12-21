"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import {
  UserMobileCard,
  UserTableRow,
} from "@/components/admin/user-rows";
import { getAdminErrorMessage } from "@/components/admin/admin-format";
import { AdminErrorState, AdminListSkeleton } from "@/components/admin/list-states";
import {
  Button,
  EmptyState,
  Field,
  Input,
  LoadMore,
  PageHeader,
  Skeleton,
  Table,
  TableHeaderCell,
  TableRow,
  Toast,
} from "@/components/ui";
import { adminKeys, disableUser, enableUser, invalidateAdmin, listUsers } from "@/services/admin";
import { useAuth } from "@/services/auth";
import type { AdminUser } from "@/types/admin";

/** Renders searchable users with disable and enable actions. */
function UsersView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const search = searchParams.get("search") ?? "";
  const [searchText, setSearchText] = useState(search);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [toastMessage, setToastMessage] = useState("");

  const query = useInfiniteQuery({
    queryKey: adminKeys.users(search),
    queryFn: ({ pageParam }) =>
      listUsers({ search: search || undefined, cursor: pageParam ?? undefined }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.hasMore ? (lastPage.pageInfo.nextCursor ?? undefined) : undefined,
  });

  const mutation = useMutation({
    mutationFn: async (note: string) => {
      if (!selectedUser) {
        return;
      }
      return selectedUser.disabledAt
        ? enableUser(selectedUser.id, note)
        : disableUser(selectedUser.id, note);
    },
    onSuccess: async () => {
      const wasDisabled = Boolean(selectedUser?.disabledAt);
      await invalidateAdmin(queryClient, [adminKeys.users(search)]);
      setSelectedUser(null);
      setToastMessage(wasDisabled ? "User enabled." : "User disabled.");
    },
  });

  const users = query.data?.pages.flatMap((page) => page.items) ?? [];
  const lastPage = query.data?.pages.at(-1);
  const isDisabling = Boolean(selectedUser) && !selectedUser?.disabledAt;

  /** Applies the email search text to the address. */
  function handleSearch() {
    const params = new URLSearchParams();
    if (searchText.trim()) {
      params.set("search", searchText.trim());
    }
    router.replace(params.toString() ? `/admin/users?${params.toString()}` : "/admin/users", {
      scroll: false,
    });
  }

  /** Opens the confirmation dialog for disabling or enabling one user. */
  function handleToggle(adminUser: AdminUser) {
    if (adminUser.id === user?.id && !adminUser.disabledAt) {
      setToastMessage("You cannot disable your own account.");
      return;
    }
    setSelectedUser(adminUser);
  }

  return (
    <div className="grid gap-6">
      <PageHeader eyebrow="DX CONNECT STAFF" title="Users" />
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          handleSearch();
        }}
      >
        <div className="min-w-64 flex-1">
          <Field label="Search by email">
            <Input
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="name@example.com"
            />
          </Field>
        </div>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>
      {query.isPending && <AdminListSkeleton />}
      {query.isError && (
        <AdminErrorState error={query.error} onRetry={() => void query.refetch()} />
      )}
      {query.data && users.length === 0 && (
        <EmptyState title="No users found" message="No users match this search." />
      )}
      {users.length > 0 && (
        <>
          <div className="hidden sm:block">
            <Table>
              <thead>
                <TableRow>
                  <TableHeaderCell>Email</TableHeaderCell>
                  <TableHeaderCell>Roles</TableHeaderCell>
                  <TableHeaderCell>Joined</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Action</TableHeaderCell>
                </TableRow>
              </thead>
              <tbody>
                {users.map((adminUser) => (
                  <UserTableRow
                    key={adminUser.id}
                    adminUser={adminUser}
                    isCurrentUser={adminUser.id === user?.id}
                    onToggle={handleToggle}
                  />
                ))}
              </tbody>
            </Table>
          </div>
          <div className="grid gap-3 sm:hidden">
            {users.map((adminUser) => (
              <UserMobileCard
                key={adminUser.id}
                adminUser={adminUser}
                isCurrentUser={adminUser.id === user?.id}
                onToggle={handleToggle}
              />
            ))}
          </div>
          <LoadMore
            hasMore={Boolean(lastPage?.pageInfo.hasMore)}
            loading={query.isFetchingNextPage}
            onClick={() => void query.fetchNextPage()}
            shown={users.length}
            total={lastPage?.pageInfo.total}
          />
        </>
      )}
      {selectedUser && (
        <ConfirmActionDialog
          open
          title={isDisabling ? "Disable user" : "Enable user"}
          description={
            isDisabling
              ? `This disables ${selectedUser.email} and signs them out everywhere.`
              : `This lets ${selectedUser.email} sign in again.`
          }
          confirmLabel={isDisabling ? "Disable" : "Enable"}
          isDestructive={isDisabling}
          isPending={mutation.isPending}
          error={mutation.isError ? getAdminErrorMessage(mutation.error) : undefined}
          onClose={() => setSelectedUser(null)}
          onConfirm={(note) => mutation.mutate(note)}
        />
      )}
      <Toast message={toastMessage} onDismiss={() => setToastMessage("")} />
    </div>
  );
}

/** Wraps the users view in Suspense for its search parameters. */
export default function UsersPageClient() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <UsersView />
    </Suspense>
  );
}
