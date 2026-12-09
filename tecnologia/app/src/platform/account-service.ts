// Our own account services (tecnologia/servicios, RF-08, RF-09): deleting the account with all its data, and
// closing the session of other phones. They need admin permissions the phone does not have, so they run on the
// server and act only on the account of the session token.
export type AccountService = {
  // Resolves only when the server finished deleting everything; rejects with AccountServiceError otherwise.
  deleteAccount(): Promise<void>;
  // Closes `target`, or every other phone of the account. Never this phone. Resolves with the closed ids.
  closeDevices(target?: string): Promise<string[]>;
};

// offline: there was no connection. timeout: the server took too long. unauthorized: the session token was
// rejected. unavailable: the server answered with an error. In every case nothing on the phone changed.
export type AccountServiceFailure = 'offline' | 'timeout' | 'unauthorized' | 'unavailable';

export class AccountServiceError extends Error {
  constructor(
    readonly reason: AccountServiceFailure,
    message: string = reason,
  ) {
    super(message);
    this.name = 'AccountServiceError';
  }
}

// Without the services URL in the build, both actions fail visibly and the rest of the app works.
export const unavailableAccountService: AccountService = {
  deleteAccount: () => Promise.reject(new AccountServiceError('unavailable', 'No services URL in this build')),
  closeDevices: () => Promise.reject(new AccountServiceError('unavailable', 'No services URL in this build')),
};
