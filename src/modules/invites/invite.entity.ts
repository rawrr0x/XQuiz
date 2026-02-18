import { Status } from 'src/common/enums/status.enum';
import { BaseEntity, Column, Entity } from 'typeorm';

@Entity()
export class Invite extends BaseEntity {
  @Column()
  description: string;

  @Column({ type: 'enum', enum: Status, default: Status.PENDING })
  status: Status;

  @Column()
  userId: number;

  @Column()
  companyId: number;
}
