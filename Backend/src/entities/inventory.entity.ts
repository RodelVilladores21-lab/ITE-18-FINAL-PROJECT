import { Entity,PrimaryGeneratedColumn,Column,CreateDateColumn,UpdateDateColumn } from 'typeorm';
@Entity('inventory') export class InventoryItem {
 @PrimaryGeneratedColumn() id:number;
 @Column() farm_id:number;
 @Column({nullable:true}) harvest_id:number;
 @Column({length:150}) item_name:string;
 @Column({type:'decimal',precision:12,scale:2,default:0}) quantity:number;
 @Column({length:20}) unit:string;
 @Column({type:'decimal',precision:12,scale:2,default:0}) low_stock_threshold:number;
 @Column({type:'text',nullable:true}) notes:string;
 @CreateDateColumn() created_at:Date;
 @UpdateDateColumn() updated_at:Date;
}
