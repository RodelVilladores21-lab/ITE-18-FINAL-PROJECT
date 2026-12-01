import { Entity,PrimaryGeneratedColumn,Column,CreateDateColumn } from 'typeorm';
@Entity('crops') export class Crop {
 @PrimaryGeneratedColumn() id:number;
 @Column({length:100}) name:string;
 @Column({length:100,nullable:true}) variety:string;
 @Column({nullable:true}) crop_type_id:number;
 @Column({type:'text',nullable:true}) description:string;
 @CreateDateColumn() created_at:Date;
}
