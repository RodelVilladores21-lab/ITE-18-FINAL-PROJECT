import { Entity,PrimaryGeneratedColumn,Column,CreateDateColumn,UpdateDateColumn } from 'typeorm';
@Entity('users') export class User {
 @PrimaryGeneratedColumn() id:number;
 @Column({length:100}) full_name:string;
 @Column({length:150,unique:true}) email:string;
 @Column({select:false}) password_hash:string;
 @Column({type:'enum',enum:['admin','manager','worker'],default:'manager'}) role:'admin'|'manager'|'worker';
 @Column({default:true}) is_active:boolean;
 @CreateDateColumn() created_at:Date;
 @UpdateDateColumn() updated_at:Date;
}
