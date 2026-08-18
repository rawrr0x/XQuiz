import { CompanyMember } from '../../company-members/company-member.entity';
import { BaseEntity } from '../../../common/base.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Quiz } from '../quiz.entity';

@Entity()
export class QuizAttempt extends BaseEntity {
  @Column()
  memberId: number;

  @ManyToOne(() => CompanyMember, (member) => member.attempts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'memberId' })
  member: CompanyMember;

  @Column()
  quizId: number;

  @ManyToOne(() => Quiz, (quiz) => quiz.attempts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'quizId' })
  quiz: Quiz;

  @Column()
  answersCount: number;

  @Column()
  rightAnswersCount: number;

  @Column({ type: 'float' })
  score: number;
}
