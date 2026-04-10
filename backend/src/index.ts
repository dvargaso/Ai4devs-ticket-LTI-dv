import { Request, Response, NextFunction } from 'express';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import routes from './routes';

export const app = express();

const port = 3010;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api', routes);

app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    res.status(400).json({
      errors: [{ msg: 'File size exceeds the 5MB limit' }],
    });
    return;
  }
  if (err.code === 'FILE_VALIDATION') {
    res.status(400).json({
      errors: [{ msg: err.message }],
    });
    return;
  }
  console.error(err.stack);
  res.status(500).json({
    errors: [{ msg: 'Something broke!' }],
  });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}
