export interface CurrentUser {
  id: number;
  email: string;
  role: 'admin' | 'manager' | 'worker';
}
