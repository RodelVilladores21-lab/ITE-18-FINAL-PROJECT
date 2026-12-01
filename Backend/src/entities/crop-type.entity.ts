import { Entity,PrimaryGeneratedColumn,Column,CreateDateColumn } from 'typeorm';
@Entity('crop_types') export class CropType {
 @PrimaryGeneratedColumn() id:number;
 @Column({length:80,unique:true}) name:string;
 @Column({type:'text',nullable:true}) description:string;
 @CreateDateColumn() created_at:Date;
}
