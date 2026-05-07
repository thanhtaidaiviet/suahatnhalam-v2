import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'suspended' | 'deleted';

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'text', unique: true })
  email!: string;

  @Column({ type: 'text', select: false })
  password!: string;

  @Column({ type: 'text' })
  firstName!: string;

  @Column({ type: 'text' })
  lastName!: string;

  @Column({ type: 'text', nullable: true })
  phone?: string | null;

  @Column({ type: 'text', default: 'user' })
  role!: UserRole;

  @Index()
  @Column({ type: 'text', default: 'active' })
  status!: UserStatus;

  @Column({ type: 'text', nullable: true })
  avatar?: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  addresses!: Array<any>;

  @Column({ type: 'text', array: true, default: () => 'ARRAY[]::text[]' })
  wishlist!: string[];

  @Column({ type: 'timestamptz', nullable: true })
  lastLogin?: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
