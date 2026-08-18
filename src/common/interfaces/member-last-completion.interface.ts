import { LastCompletion } from './last-completion.interface';

export interface MemberLastCompletion extends LastCompletion {
  memberId: number;
  email: string;
}
