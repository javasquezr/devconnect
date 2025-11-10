import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Post, Comment, User } from '../models/post.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private postsSubject = new BehaviorSubject<Post[]>([]);
  public posts$: Observable<Post[]> = this.postsSubject.asObservable();

  constructor(private authService: AuthService) {
    this.loadPosts();
  }

  /**
   * Cargar posts desde LocalStorage
   */
  private loadPosts(): void {
    const stored = localStorage.getItem('devconnect_posts');
    if (stored) {
      try {
        const posts = JSON.parse(stored);
        const postsWithDates = posts.map((p: any) => ({
          ...p,
          user: {
            ...p.user,
            createdAt: new Date(p.user.createdAt)
          },
          comments: p.comments.map((c: any) => ({
            ...c,
            user: {
              ...c.user,
              createdAt: new Date(c.user.createdAt)
            },
            createdAt: new Date(c.createdAt)
          })),
          createdAt: new Date(p.createdAt),
          updatedAt: new Date(p.updatedAt)
        }));
        this.postsSubject.next(postsWithDates);
      } catch (error) {
        console.error('Error al cargar posts:', error);
        this.postsSubject.next([]);
      }
    } else {
      // Posts de ejemplo
      this.createSamplePosts();
    }
  }

  /**
   * Crear posts de ejemplo
   */
  private createSamplePosts(): void {
    const samplePosts: Post[] = [
      {
        id: '1',
        userId: 'sample1',
        user: {
          id: 'sample1',
          email: 'dev1@example.com',
          displayName: 'John Doe',
          photoURL: 'https://ui-avatars.com/api/?name=John+Doe&background=random',
          createdAt: new Date()
        },
        content: '¡Acabo de completar mi primer proyecto en Angular! 🎉',
        likes: [],
        comments: [],
        createdAt: new Date(Date.now() - 86400000),
        updatedAt: new Date(Date.now() - 86400000)
      },
      {
        id: '2',
        userId: 'sample2',
        user: {
          id: 'sample2',
          email: 'dev2@example.com',
          displayName: 'Jane Smith',
          photoURL: 'https://ui-avatars.com/api/?name=Jane+Smith&background=random',
          createdAt: new Date()
        },
        content: 'Compartiendo algunos tips de TypeScript que me han ayudado mucho en mis proyectos.',
        likes: ['sample1'],
        comments: [],
        createdAt: new Date(Date.now() - 43200000),
        updatedAt: new Date(Date.now() - 43200000)
      }
    ];
    this.postsSubject.next(samplePosts);
    this.savePosts(samplePosts);
  }

  /**
   * Guardar posts
   */
  private savePosts(posts: Post[]): void {
    localStorage.setItem('devconnect_posts', JSON.stringify(posts));
  }

  /**
   * Obtener todos los posts
   */
  getPosts(): Observable<Post[]> {
    return this.posts$;
  }

  /**
   * Crear nuevo post
   */
  createPost(content: string, imageUrl?: string): Post {
    const user = this.authService.getCurrentUser();
    if (!user) {
      throw new Error('Usuario no autenticado');
    }

    const newPost: Post = {
      id: this.generateId(),
      userId: user.id,
      user: user,
      content: content,
      imageUrl: imageUrl,
      likes: [],
      comments: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const current = this.postsSubject.value;
    const updated = [newPost, ...current];
    this.postsSubject.next(updated);
    this.savePosts(updated);
    return newPost;
  }

  /**
   * Eliminar post
   */
  deletePost(postId: string): boolean {
    const user = this.authService.getCurrentUser();
    if (!user) {
      return false;
    }

    const current = this.postsSubject.value;
    const post = current.find(p => p.id === postId);
    
    if (post && post.userId === user.id) {
      const filtered = current.filter(p => p.id !== postId);
      this.postsSubject.next(filtered);
      this.savePosts(filtered);
      return true;
    }
    
    return false;
  }

  /**
   * Like/Unlike post
   */
  toggleLike(postId: string): void {
    const user = this.authService.getCurrentUser();
    if (!user) {
      return;
    }

    const current = this.postsSubject.value;
    const post = current.find(p => p.id === postId);
    
    if (post) {
      const index = post.likes.indexOf(user.id);
      if (index > -1) {
        post.likes.splice(index, 1);
      } else {
        post.likes.push(user.id);
      }
      post.updatedAt = new Date();
      this.postsSubject.next([...current]);
      this.savePosts([...current]);
    }
  }

  /**
   * Agregar comentario
   */
  addComment(postId: string, content: string): Comment {
    const user = this.authService.getCurrentUser();
    if (!user) {
      throw new Error('Usuario no autenticado');
    }

    const newComment: Comment = {
      id: this.generateId(),
      postId: postId,
      userId: user.id,
      user: user,
      content: content,
      createdAt: new Date()
    };

    const current = this.postsSubject.value;
    const post = current.find(p => p.id === postId);
    
    if (post) {
      post.comments.push(newComment);
      post.updatedAt = new Date();
      this.postsSubject.next([...current]);
      this.savePosts([...current]);
    }

    return newComment;
  }

  /**
   * Eliminar comentario
   */
  deleteComment(postId: string, commentId: string): boolean {
    const user = this.authService.getCurrentUser();
    if (!user) {
      return false;
    }

    const current = this.postsSubject.value;
    const post = current.find(p => p.id === postId);
    
    if (post) {
      const comment = post.comments.find(c => c.id === commentId);
      if (comment && comment.userId === user.id) {
        post.comments = post.comments.filter(c => c.id !== commentId);
        post.updatedAt = new Date();
        this.postsSubject.next([...current]);
        this.savePosts([...current]);
        return true;
      }
    }
    
    return false;
  }

  /**
   * Verificar si el usuario le dio like
   */
  isLikedByUser(postId: string): boolean {
    const user = this.authService.getCurrentUser();
    if (!user) {
      return false;
    }

    const post = this.postsSubject.value.find(p => p.id === postId);
    return post ? post.likes.includes(user.id) : false;
  }

  /**
   * Generar ID único
   */
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

