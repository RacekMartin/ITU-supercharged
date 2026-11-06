// author: Martin Mezei [xmezeim00]
export type RegistrationData = {
  name: string;
  email: string;
  password: string;
};

export type LoginData = {
  email: string;
  password: string;
};

export type AuthenticatedUser = {
  id: string;
  name: string;
};
