import { Entity,PrimaryGeneratedColumn,Column,CreateDateColumn,UpdateDateColumn } from 'typeorm';
@Entity('plantings') export class Planting {
 @PrimaryGeneratedColumn() id:number;
 @Column() farm_id:number;
 @Column() crop_id:number;
 @Column({type:'decimal',precision:10,scale:2}) planted_area_hectares:number;
 @Column({type:'date'}) planting_date:string;
 @Column({type:'date',nullable:true}) expected_harvest_date:string;
 @Column({type:'enum',enum:['planned','growing','harvested','cancelled'],default:'planned'}) status:string;
 @Column({type:'text',nullable:true}) notes:string;
 @CreateDateColumn() created_at:Date;
 @UpdateDateColumn() updated_at:Date;
}
