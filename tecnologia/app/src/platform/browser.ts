// A web page opened inside the app (RF-33): porphyria.lat's library and specialists, the install link. The address
// is opened as it is given: whoever calls this never adds data of the person to it.
export type Browser = {
  open(url: string): Promise<void>;
};
