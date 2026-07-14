import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'hero_images' })
export class HeroImage {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  title!: string;

  // Optional custom title color (e.g. "#ffffff" or "rgb(255,255,255)")
  @Column({ type: 'text', nullable: true })
  titleColor?: string | null;

  @Column({ type: 'text' })
  imageUrl!: string;

  @Column({ type: 'text', nullable: true })
  mobileImageUrl?: string | null;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  // Optional custom description color
  @Column({ type: 'text', nullable: true })
  descriptionColor?: string | null;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  settings!: {
    backgroundColor?: string;
    backgroundSoft?: string;
    accentColor?: string;
    glowColor?: string;
  };

  @Index()
  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
