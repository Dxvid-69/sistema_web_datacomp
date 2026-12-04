import { ProblemDetails } from '../contracts/problem-details.dto';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly detail: string;
  public readonly errors?: Record<string, string[]>;
  public readonly instance?: string;

  constructor(problem: ProblemDetails) {
    super(problem.detail || problem.title || 'Error en solicitud API');
    this.name = 'ApiError';
    this.status = problem.status;
    this.code = problem.type;
    this.detail = problem.detail;
    this.errors = problem.errors;
    this.instance = problem.instance;
  }
}
