import { Entity,PrimaryGeneratedColumn,Column,CreateDateColumn,UpdateDateColumn } from 'typeorm';
@Entity('farms') export class Farm {
 @PrimaryGeneratedColumn() id:number;
 @Column({length:150}) name:string;
 @Column({length:255,nullable:true}) location:string;
 @Column({type:'decimal',precision:10,scale:2,default:0}) area_hectares:number;
 @Column() owner_user_id:number;
 @CreateDateColumn() created_at:Date;
 @UpdateDateColumn() updated_at:Date;
}
