import { Role } from '../../common/enums/role.enum';
import { BaseEntity } from '../../common/base.entity';
import { Column, Entity, ManyToMany, OneToMany } from 'typeorm';
import { Company } from '../companies/company.entity';
import { Request } from '../requests/request.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  name: string;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.GUEST,
  })
  role: Role;

  @OneToMany(() => Company, (company) => company.owner)
  ownCompanies: Company[];

  @ManyToMany(() => Company, (company) => company.members)
  companies: Company[];

  @OneToMany(() => Request, (request) => request.user)
  requests: Request[];

  @Column()
  invites: string;

  @Column({ nullable: true })
  password: string;
}
