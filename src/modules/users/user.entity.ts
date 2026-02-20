import { Role } from '../../common/enums/role.enum';
import { BaseEntity } from '../../common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { Company } from '../companies/company.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  name: string;

<<<<<<< BE-8-company-crud
  @Column({
    type: 'enum',
    enum: Role,
    default: Role.GUEST,
  })
  role: Role;

  @OneToMany(() => Company, (company) => company.owner)
  ownCompanies: Company[];

=======
>>>>>>> develop
  @Column({ nullable: true })
  password: string;
}
