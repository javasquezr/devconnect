import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Post } from '../../models/post.model';
import { PostService } from '../../services/post.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-post-card',
  templateUrl: './post-card.component.html',
  styleUrls: ['./post-card.component.scss']
})
export class PostCardComponent {
  @Input() post!: Post;
  @Output() like = new EventEmitter<string>();
  @Output() delete = new EventEmitter<string>();
  
  showComments = false;
  commentContent = '';

  constructor(
    private postService: PostService,
    private authService: AuthService
  ) {}

  /**
   * Toggle like
   */
  onLike(): void {
    this.like.emit(this.post.id);
  }

  /**
   * Verificar si está liked
   */
  isLiked(): boolean {
    return this.postService.isLikedByUser(this.post.id);
  }

  /**
   * Toggle comentarios
   */
  toggleComments(): void {
    this.showComments = !this.showComments;
  }

  /**
   * Agregar comentario
   */
  addComment(): void {
    if (this.commentContent.trim()) {
      this.postService.addComment(this.post.id, this.commentContent);
      this.commentContent = '';
      this.showComments = true;
    }
  }

  /**
   * Eliminar comentario
   */
  deleteComment(commentId: string): void {
    this.postService.deleteComment(this.post.id, commentId);
  }

  /**
   * Verificar si es el autor del post
   */
  isAuthor(): boolean {
    const user = this.authService.getCurrentUser();
    return user ? user.id === this.post.userId : false;
  }

  /**
   * Verificar si es el autor del comentario
   */
  isCommentAuthor(commentUserId: string): boolean {
    const user = this.authService.getCurrentUser();
    return user ? user.id === commentUserId : false;
  }

  /**
   * Formatear fecha
   */
  formatDate(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `hace ${days} día${days > 1 ? 's' : ''}`;
    } else if (hours > 0) {
      return `hace ${hours} hora${hours > 1 ? 's' : ''}`;
    } else if (minutes > 0) {
      return `hace ${minutes} minuto${minutes > 1 ? 's' : ''}`;
    } else {
      return 'ahora mismo';
    }
  }
}

