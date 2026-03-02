import { AnswerType } from '../../../common/enums/answer-type.enum';
import { BaseEntity } from '../../../common/base.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Question } from '../questions/question.entity';

@Entity()
export class Answer extends BaseEntity {
  @Column()
  title: string;

  @Column({
    type: 'enum',
    enum: AnswerType,
  })
  type: AnswerType;

  @Column()
  questionId: number;

  @ManyToOne(() => Question, (question) => question.answers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'questionId' })
  question: Question;
}
