import { BaseEntity } from '../../../common/base.entity';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { Quiz } from '../quiz.entity';
import { Answer } from '../answers/answer.entity';

@Entity()
export class Question extends BaseEntity {
  @Column()
  title: string;

  @Column()
  quizId: number;

  @ManyToOne(() => Quiz, (quiz) => quiz.questions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'quizId' })
  quiz: Quiz;

  @OneToMany(() => Answer, (answer) => answer.question)
  answers: Answer[];

  @Column()
  maxAnswersCount: number;
}
