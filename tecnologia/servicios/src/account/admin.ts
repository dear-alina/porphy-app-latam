/**
 * What the account services do with admin permissions the phone does not have (RF-08, RF-09). Every method acts
 * only on the uid of the verified token, which the route passes in.
 */
export interface AccountAdmin {
  /**
   * Deletes, in this order, everything under `patients/{uid}` in Firestore, every file under `photos/{uid}/` in
   * Cloud Storage and the Identity Platform account. It can be called again after a failure: what is already gone
   * is not an error.
   */
  deleteAccount(uid: string): Promise<void>;
  /**
   * Marks as closed, with the date, the devices of the account other than `callerDevice`, or only `target`.
   * Devices already closed are left as they are. Returns the ids it closed.
   */
  closeDevices(uid: string, callerDevice: string, target?: string): Promise<string[]>;
}

/** One of the three steps of the deletion failed; the route answers 503 and the phone may try again. */
export class AccountAdminError extends Error {}
