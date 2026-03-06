import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from '../users/user.entity';
import { BaseEntity } from '../../common/base.entity';
import { CompanyMember } from '../company-members/company-member.entity';
import { Invite } from '../invites/invite.entity';
import { Request } from '../requests/request.entity';
import { Quiz } from '../quizzes/quiz.entity';

@Entity('companies')
export class Company extends BaseEntity {
  @Column()
  name: string;

  @Column()
  description: string;

  @Column()
  visible: boolean;

  @Column()
  ownerId: number;

  @ManyToOne(() => User, (user) => user.ownCompanies, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'ownerId' })
  owner: User;

  @OneToMany(() => CompanyMember, (companyMember) => companyMember.company)
  companyMembers: CompanyMember[];

  @OneToMany(() => Invite, (invite) => invite.company)
  invites: Invite[];

  @OneToMany(() => Request, (request) => request.company)
  requests: Request[];

  @OneToMany(() => Quiz, (quiz) => quiz.company)
  quizzes: Quiz[];
}
