export type Json =
	| string
	| number
	| boolean
	| null
	| { [key: string]: Json | undefined }
	| Json[];

export interface Database {
	public: {
		Tables: {
			contact_messages: {
				Row: {
					email: string | null;
					name: string | null;
					subject: string | null;
					id: string;
					body: string | null;
					updated_at: Date | null;
					created_at: Date;
				};
				Insert: {
					email?: string | null;
					name?: string | null;
					subject?: string | null;
					id?: string;
					body?: string | null;
					updated_at: Date | null;
				};
				Update: {
					email: string | null;
					name: string | null;
					subject: string | null;
					id: string;
					body: string | null;
					updated_at: Date | null;
				};
				Relationships: [];
			};
			profiles: {
				Row: {
					name: string | null;
					id: string;
					updated_at: string | null;
					created_at: Date;
				};
				Insert: {
					name?: string | null;
					id: string;
					updated_at?: Date | null;
				};
				Update: {
					name?: string | null;
					id?: string;
					updated_at?: string | null;
				};
				Relationships: [
					{
						foreignKeyName: 'profiles_id_fkey';
						columns: ['id'];
						referencedRelation: 'users';
						referencedColumns: ['id'];
					},
				];
			};
			stripe_customers: {
				Row: {
					stripe_customer_id: string;
					updated_at: Date | null;
					user_id: string;
					created_at: Date;
				};
				Insert: {
					stripe_customer_id: string;
					updated_at?: Date | null;
					user_id: string;
				};
				Update: {
					stripe_customer_id?: string;
					updated_at?: Date | null;
					user_id?: string;
				};
				Relationships: [
					{
						foreignKeyName: 'stripe_customers_user_id_fkey';
						columns: ['user_id'];
						referencedRelation: 'users';
						referencedColumns: ['id'];
					},
				];
			};
			// User Credits table
			user_credits: {
				Row: {
					user_id: string;
					credits: number;
					created_at: Date;
					updated_at: Date | null;
				};
				Insert: {
					user_id: string;
					credits: number;
					created_at?: Date;
					updated_at?: Date | null;
				};
				Update: {
					user_id?: string;
					credits?: number;
					created_at?: Date;
					updated_at?: Date | null;
				};
				Relationships: [
					{
						foreignKeyName: 'user_credits_user_id_fkey';
						columns: ['user_id'];
						referencedRelation: 'users';
						referencedColumns: ['id'];
					},
				];
			};
			// Credit Transactions table
			credit_transactions: {
				Row: {
					id: string;
					user_id: string;
					type: string;
					amount: number;
					description: string;
					created_at: Date;
					updated_at: Date | null;
				};
				Insert: {
					id?: string;
					user_id: string;
					type: string;
					amount: number;
					description: string;
					created_at?: Date;
					updated_at?: Date | null;
				};
				Update: {
					id?: string;
					user_id?: string;
					type?: string;
					amount?: number;
					description?: string;
					created_at?: Date;
					updated_at?: Date | null;
				};
				Relationships: [
					{
						foreignKeyName: 'credit_transactions_user_id_fkey';
						columns: ['user_id'];
						referencedRelation: 'users';
						referencedColumns: ['id'];
					},
				];
			};
			// TODO: we'll need to use that once we handle products nicely
			// 	user_products: {
			// 		Row: {
			// 			user_id: string;
			// 			stripe_product_id: string;
			// 			type: 'payment' | 'subscription';
			// 			created_at: Date;
			// 			updated_at: Date | null;
			// 		};
			// 		Insert: {
			// 			user_id: string;
			// 			stripe_product_id: string;
			// 			type: 'payment' | 'subscription';
			// 			updated_at?: Date | null;
			// 		};
			// 		Update: {
			// 			user_id?: string;
			// 			stripe_product_id?: string;
			// 			updated_at?: Date | null;
			// 		};
			// 		Relationships: [
			// 			{
			// 				foreignKeyName: 'user_products_user_id_fkey';
			// 				columns: ['user_id'];
			// 				referencedRelation: 'users';
			// 				referencedColumns: ['id'];
			// 			},
			// 		];
			// 	};
		};
		Views: {
			[_ in never]: never;
		};
		Functions: {
			user_password_set: {
				Args: {
					[_ in never]: never;
				};
				Returns: boolean;
			};
			// Function to increment user credits
			increment_user_credits: {
				Args: {
					user_id_param: string;
					increment_amount: number;
				};
				Returns: void;
			};
			// Function to decrement user credits
			decrement_user_credits: {
				Args: {
					user_id_param: string;
					decrement_amount: number;
				};
				Returns: void;
			};
		};
		Enums: {
			stripe_payment_mode: {
				values: ['payment', 'subscription'];
			};
		};
		CompositeTypes: {
			[_ in never]: never;
		};
	};
}
