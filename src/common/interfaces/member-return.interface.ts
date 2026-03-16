import { CompanyRole } from '../enums/company-role.enum';

export interface MemberReturn {
  id: number;
  role: CompanyRole;
  userId: number;
  email: string;
  name: string;
}
