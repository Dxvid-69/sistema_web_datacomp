export declare class CreateUserRequestDto {
    name: string;
    email: string;
    password: string;
    phone?: string;
    roleCodes: string[];
}
export declare class UpdateUserRequestDto {
    name?: string;
    phone?: string;
    active?: boolean;
}
export declare class AssignRoleRequestDto {
    roleCode: string;
}
export declare class UserRoleDto {
    id: string;
    code: string;
    name: string;
}
export declare class UserResponseDto {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    active: boolean;
    roles: UserRoleDto[];
    createdAt: string;
    updatedAt: string;
}
