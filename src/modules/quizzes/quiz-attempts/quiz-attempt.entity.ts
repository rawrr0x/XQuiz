import { CompanyMember } from '../../company-members/company-member.entity';
import { BaseEntity } from '../../../common/base.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Quiz } from '../quiz.entity';

@Entity()
export class QuizAttempt extends BaseEntity {
  @Column()
  memberId: number;

  @ManyToOne(() => CompanyMember, (member) => member.attempts)
  @JoinColumn({ name: 'memberId' })
  member: CompanyMember;

  @Column()
  quizId: number;

  @ManyToOne(() => Quiz, (quiz) => quiz.attempts)
  @JoinColumn({ name: 'quizId' })
  quiz: Quiz;

  @Column()
  rightAnswersCount: number;

  @Column()
  score: number;
}
