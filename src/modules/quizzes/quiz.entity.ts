import { BaseEntity } from '../../common/base.entity';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { Company } from '../companies/company.entity';
import { Question } from './questions/question.entity';
import { QuizAttempt } from './quiz-attempts/quiz-attempt.entity';

@Entity()
export class Quiz extends BaseEntity {
  @Column()
  title: string;

  @Column()
  description: string;

  @Column({ nullable: true })
  completionFrequency: number;

  @Column()
  companyId: number;

  @ManyToOne(() => Company, (company) => company.quizzes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @OneToMany(() => Question, (question) => question.quiz)
  questions: Question[];

  @OneToMany(() => QuizAttempt, (attempt) => attempt.quiz)
  attempts: QuizAttempt[];
}
