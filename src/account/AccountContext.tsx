import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react'
import type { Account, AccountState } from './account'

const AccountContext = createContext<Account | null>(null)

export function AccountProvider({ account, children }: { account: Account | null; children: ReactNode }) {
  return <AccountContext value={account}>{children}</AccountContext>
}

/** Null when this copy of the site was built without accounts. */
export const useAccount = (): Account | null => useContext(AccountContext)

const never = () => () => {}

export function useAccountState(): AccountState | null {
  const account = useAccount()
  return useSyncExternalStore(account?.subscribe ?? never, () => account?.getState() ?? null)
}
