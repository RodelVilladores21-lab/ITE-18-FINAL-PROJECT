import { Entity,PrimaryGeneratedColumn,Column,CreateDateColumn } from 'typeorm';
@Entity('harvests') export class Harvest {
 @PrimaryGeneratedColumn() id:number;
 @Column() planting_id:number;
 @Column({type:'date'}) harvest_date:string;
 @Column({type:'decimal',precision:12,scale:2}) quantity:number;
 @Column({length:20}) unit:string;
 @Column({type:'text',nullable:true}) notes:string;
 @Column({nullable:true}) recorded_by:number;
 @CreateDateColumn() created_at:Date;
}
