/*
interfaces are similar to Java DTOs. In this case the TS interface is enforcing
the structure of an object (NoteCardInterface).
 */

export interface NoteCardInterface {
    id: number,
    back: string,
    title: string,
    isPublic: boolean,
    createdAt: string,
    updatedAt: string,
    subcategoryId: number,
    userId: number,
    front: string
}