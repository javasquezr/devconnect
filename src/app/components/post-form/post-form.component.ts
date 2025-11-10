import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PostService } from '../../services/post.service';

@Component({
  selector: 'app-post-form',
  templateUrl: './post-form.component.html',
  styleUrls: ['./post-form.component.scss']
})
export class PostFormComponent {
  postForm: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private postService: PostService
  ) {
    this.postForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(1)]],
      imageUrl: ['']
    });
  }

  /**
   * Crear post
   */
  onSubmit(): void {
    if (this.postForm.valid) {
      this.isSubmitting = true;
      const { content, imageUrl } = this.postForm.value;

      try {
        this.postService.createPost(content, imageUrl || undefined);
        this.postForm.reset();
        this.isSubmitting = false;
      } catch (error) {
        console.error('Error al crear post:', error);
        this.isSubmitting = false;
      }
    }
  }
}

