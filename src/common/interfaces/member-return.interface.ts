import { CompanyRole } from '../enums/company-role.enum';

export interface MemberReturn {
  id: number;
  role: CompanyRole;
  email: string;
  name: string;
}
