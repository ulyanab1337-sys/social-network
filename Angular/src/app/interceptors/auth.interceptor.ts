import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Клонируем запрос и добавляем withCredentials: true
  const clonedReq = req.clone({
    withCredentials: true
  });
  return next(clonedReq);
};
