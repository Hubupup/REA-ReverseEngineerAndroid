/**
 * Type-only shim for the upstream API-contract reader.
 *
 * GraphQL inspection is not part of this Android-only fork's public surface;
 * keeping the upstream source compilable must not require installing the
 * non-Android `graphql` runtime dependency.
 */
declare module "graphql" {
  export type ASTNode = any;
  export type DocumentNode = any;
  export type DefinitionNode = any;
  export type OperationDefinitionNode = any;
  export type FragmentDefinitionNode = any;
  export type FragmentSpreadNode = any;
  export type SelectionSetNode = any;
  export type FieldNode = any;
  export type SelectionNode = any;
  export type ValueNode = any;
  export type TypeNode = any;
  export type GraphQLSchema = any;
  export type GraphQLNamedType = any;
  export type GraphQLField = any;
  export type GraphQLInputField = any;
  export type GraphQLArgument = any;
  export type GraphQLEnumValue = any;
  export type GraphQLDirective = any;
  export type GraphQLObjectType = any;
  export type GraphQLInterfaceType = any;
  export type GraphQLUnionType = any;
  export type GraphQLEnumType = any;
  export type GraphQLScalarType = any;
  export type GraphQLInputObjectType = any;
  export type Kind = any;
  export const Kind: any;
  export const version: string;
  export class GraphQLError extends Error {
    readonly positions?: readonly number[];
    readonly locations?: readonly { readonly line: number; readonly column: number }[];
  }
  export const Source: any;
  export function parse(...args: any[]): any;
  export function visit(...args: any[]): any;
  export function buildASTSchema(...args: any[]): any;
  export function print(...args: any[]): string;
  export function isExecutableDefinitionNode(...args: any[]): boolean;
  export function isTypeDefinitionNode(...args: any[]): boolean;
  export function isTypeExtensionNode(...args: any[]): boolean;
  export class TypeInfo {
    constructor(...args: any[]);
    getFieldDef(...args: any[]): any;
    getParentType(...args: any[]): any;
    getType(...args: any[]): any;
    enter(...args: any[]): any;
    leave(...args: any[]): any;
  }
  export function visitWithTypeInfo(...args: any[]): any;
}
