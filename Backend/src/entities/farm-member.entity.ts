import { Entity,PrimaryColumn,Column,CreateDateColumn } from 'typeorm';
@Entity('farm_members') export class FarmMember {
 @PrimaryColumn() farm_id:number;
 @PrimaryColumn() user_id:number;
 @Column({default:false}) can_record_harvest:boolean;
 @CreateDateColumn() assigned_at:Date;
}
