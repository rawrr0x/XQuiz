import { BaseEntity } from '../../common/base.entity';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';
import { CompanyRole } from '../../common/enums/company-role.enum';
import { QuizAttempt } from '../quizzes/quiz-attempts/quiz-attempt.entity';

@Entity()
export class CompanyMember extends BaseEntity {
  @ManyToOne(() => User, (user) => user.companyMembers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: number;

  @ManyToOne(() => Company, (company) => company.companyMembers)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column()
  companyId: number;

  @Column({
    type: 'enum',
    enum: CompanyRole,
    default: CompanyRole.MEMBER,
  })
  companyRole: CompanyRole;

  @OneToMany(() => QuizAttempt, (attempts) => attempts.member)
  attempts: QuizAttempt[];

  @Column({ default: 0 })
  answersAmount: number;

  @Column({ default: 0 })
  rightAnswersAmount: number;

  @Column({ type: 'float', default: 0 })
  averageScore: number;
}
