import { Entity,PrimaryGeneratedColumn,Column,CreateDateColumn } from 'typeorm';
@Entity('activities') export class Activity {
 @PrimaryGeneratedColumn() id:number;
 @Column() farm_id:number;
 @Column({nullable:true}) planting_id:number;
 @Column({length:100}) activity_type:string;
 @Column({type:'date'}) activity_date:string;
 @Column({type:'text',nullable:true}) description:string;
 @Column({nullable:true}) recorded_by:number;
 @CreateDateColumn() created_at:Date;
}
