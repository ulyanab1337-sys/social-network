import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class DatabaseService {
  private dbPath = path.join(__dirname, '..', '..', 'data', 'db.json');

  // Читаем данные
  readData(): any {
    const jsonData = fs.readFileSync(this.dbPath, 'utf-8');
    return JSON.parse(jsonData);
  }

  // Записываем данные
  writeData(data: any): void {
    fs.writeFileSync(this.dbPath, JSON.stringify(data, null, 2));
  }
}