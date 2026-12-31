import { Request } from 'express';
import { FeedbackCategory, FeedbackRecord } from '../db.js';

export interface FeedbackRequestBody {
  name?: string;
  contact?: string;
  category?: FeedbackCategory;
  message: string;
  rating?: number;
}

export interface AdminLoginBody {
  username?: string;
  password?: string;
}

export interface AdminStatusBody {
  status: 'new' | 'unread' | 'reviewed' | 'resolved';
}

export interface AdminImportBody {
  raw: string | any[];
  mode?: 'merge' | 'replace';
  format?: 'json' | 'csv';
}

export interface AuthenticatedAdminRequest extends Request {
  adminUser?: string;
}

export interface ApiResponseSuccess<T = any> {
  success: true;
  message?: string;
  data?: T;
}

export interface ApiResponseError {
  success: false;
  error: string;
}

export type ApiResponse<T = any> = ApiResponseSuccess<T> | ApiResponseError;
