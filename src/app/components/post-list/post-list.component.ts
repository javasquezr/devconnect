import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Post } from '../../models/post.model';
import { PostService } from '../../services/post.service';

@Component({
  selector: 'app-post-list',
  templateUrl: './post-list.component.html',
  styleUrls: ['./post-list.component.scss']
})
export class PostListComponent implements OnInit {
  posts$: Observable<Post[]>;

  constructor(private postService: PostService) {
    this.posts$ = this.postService.getPosts();
  }

  ngOnInit(): void {}

  /**
   * Toggle like
   */
  toggleLike(postId: string): void {
    this.postService.toggleLike(postId);
  }

  /**
   * Verificar si está liked
   */
  isLiked(postId: string): boolean {
    return this.postService.isLikedByUser(postId);
  }

  /**
   * Eliminar post
   */
  deletePost(postId: string): void {
    if (confirm('¿Estás seguro de que deseas eliminar este post?')) {
      this.postService.deletePost(postId);
    }
  }
}

