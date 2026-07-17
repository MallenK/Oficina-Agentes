import { Body, Controller, Get, Header, Param, ParseIntPipe, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import type { User } from '@prisma/client';
import { UsersService } from '../users/users.service';
import { NfcEventsService } from '../nfc-events/nfc-events.service';
import { ShoppingItemsService } from '../shopping-items/shopping-items.service';
import { TasksService } from '../tasks/tasks.service';
import { CreateShoppingItemDto } from '../shopping-items/dto/create-shopping-item.dto';
import type { ShoppingItemResponseDto } from '../shopping-items/dto/shopping-item-response.dto';
import { CreateTaskDto } from '../tasks/dto/create-task.dto';
import type { TaskResponseDto } from '../tasks/dto/task-response.dto';
import type { UserPublicResponseDto } from '../users/dto/user-response.dto';
import { DeviceAuthGuard } from '../common/guards/device-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { NFC_DEVICE_TOKEN_COOKIE, NFC_DEVICE_TOKEN_COOKIE_MAX_AGE_MS } from '../common/constants';

@Controller('portal')
export class PortalController {
  constructor(
    private readonly usersService: UsersService,
    private readonly nfcEventsService: NfcEventsService,
    private readonly shoppingItemsService: ShoppingItemsService,
    private readonly tasksService: TasksService,
  ) {}

  // Página principal: saludo + lista de la compra + tareas. Requiere identidad por cookie.
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', 'no-store, no-cache, must-revalidate, private')
  @Header('Pragma', 'no-cache')
  async home(@Req() req: Request): Promise<string> {
    const token = req.cookies?.[NFC_DEVICE_TOKEN_COOKIE];
    const user = token ? await this.usersService.findByDeviceToken(token) : null;

    if (!user) {
      return this.renderUnknownPage();
    }

    const [shoppingItems, tasks, users] = await Promise.all([
      this.shoppingItemsService.findAll(),
      this.tasksService.findAll(),
      this.usersService.findAll(),
    ]);

    const nameById = new Map(users.map((u) => [u.id, u.name]));

    return this.renderPortalPage(user, shoppingItems, tasks, nameById);
  }

  // Selector "¿quién eres?": se muestra cuando el móvil que toca la etiqueta no está
  // identificado todavía. Elegir un nombre aquí es lo que fija la cookie (ver selectUser).
  @Get('select')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', 'no-store, no-cache, must-revalidate, private')
  @Header('Pragma', 'no-cache')
  async select(@Query('tag_id') tagId?: string): Promise<string> {
    const users = await this.usersService.findAll();
    return this.renderSelectPage(users, tagId);
  }

  @Get('select/:userId')
  @Header('Cache-Control', 'no-store, no-cache, must-revalidate, private')
  @Header('Pragma', 'no-cache')
  async selectUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Query('tag_id') tagId: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    const user = await this.usersService.findByIdOrThrow(userId);

    if (tagId) {
      await this.nfcEventsService.registerScan(user, { tag_id: tagId });
    }

    res.cookie(NFC_DEVICE_TOKEN_COOKIE, user.deviceToken, {
      maxAge: NFC_DEVICE_TOKEN_COOKIE_MAX_AGE_MS,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    res.redirect('/portal');
  }

  @Post('shopping-items')
  @UseGuards(DeviceAuthGuard)
  async addShoppingItem(@CurrentUser() user: User, @Body() dto: CreateShoppingItemDto, @Res() res: Response): Promise<void> {
    await this.shoppingItemsService.createItem(user, dto);
    res.redirect('/portal');
  }

  @Post('shopping-items/:id/toggle')
  @UseGuards(DeviceAuthGuard)
  async toggleShoppingItem(@Param('id', ParseIntPipe) id: number, @Res() res: Response): Promise<void> {
    const items = await this.shoppingItemsService.findAll();
    const current = items.find((item) => item.id === id);
    if (current) {
      await this.shoppingItemsService.updateChecked(id, { checked: !current.checked });
    }
    res.redirect('/portal');
  }

  @Post('tasks')
  @UseGuards(DeviceAuthGuard)
  async addTask(@CurrentUser() user: User, @Body() dto: CreateTaskDto, @Res() res: Response): Promise<void> {
    await this.tasksService.createTask(user, dto);
    res.redirect('/portal');
  }

  @Post('tasks/:id/toggle')
  @UseGuards(DeviceAuthGuard)
  async toggleTask(@Param('id', ParseIntPipe) id: number, @Res() res: Response): Promise<void> {
    const tasks = await this.tasksService.findAll();
    const current = tasks.find((task) => task.id === id);
    if (current) {
      await this.tasksService.updateCompleted(id, { completed: !current.completed });
    }
    res.redirect('/portal');
  }

  // ---- rendering ----

  private renderUnknownPage(): string {
    return this.htmlShell(`
      <div class="card">
        <div class="emoji">📱</div>
        <h1>Toca la etiqueta de la puerta</h1>
        <p>Este móvil todavía no está identificado.</p>
      </div>
    `);
  }

  private renderSelectPage(users: UserPublicResponseDto[], tagId?: string): string {
    const query = tagId ? `?tag_id=${encodeURIComponent(tagId)}` : '';
    const buttons = users
      .map((u) => `<a class="pick" href="/portal/select/${u.id}${query}">${this.escape(u.name)}</a>`)
      .join('');

    return this.htmlShell(`
      <div class="card">
        <div class="emoji">👋</div>
        <h1>¿Quién eres?</h1>
        <div class="picks">${buttons}</div>
      </div>
    `);
  }

  private renderPortalPage(
    user: User,
    shoppingItems: ShoppingItemResponseDto[],
    tasks: TaskResponseDto[],
    nameById: Map<number, string>,
  ): string {
    const shoppingRows =
      [...shoppingItems]
        .sort((a, b) => Number(a.checked) - Number(b.checked))
        .map((item) => this.renderShoppingRow(item))
        .join('') || '<p class="empty">Sin items todavía.</p>';

    const taskRows =
      [...tasks]
        .sort((a, b) => Number(a.completed) - Number(b.completed))
        .map((task) => this.renderTaskRow(task, nameById))
        .join('') || '<p class="empty">Sin tareas todavía.</p>';

    return this.htmlShell(`
      <div class="wrap">
        <h1>Hola, ${this.escape(user.name)} 👋</h1>

        <section>
          <h2>🛒 Lista de la compra</h2>
          ${shoppingRows}
          <form method="post" action="/portal/shopping-items" class="add-form">
            <input type="text" name="item" placeholder="Añadir item..." required maxlength="255" />
            <input type="number" name="quantity" value="1" min="1" />
            <button type="submit">+</button>
          </form>
        </section>

        <section>
          <h2>✅ Tareas</h2>
          ${taskRows}
          <form method="post" action="/portal/tasks" class="add-form">
            <input type="text" name="title" placeholder="Añadir tarea..." required maxlength="255" />
            <button type="submit">+</button>
          </form>
        </section>
      </div>
    `);
  }

  private renderShoppingRow(item: ShoppingItemResponseDto): string {
    const qty = item.quantity > 1 ? ` (x${item.quantity})` : '';
    return `
      <form method="post" action="/portal/shopping-items/${item.id}/toggle" class="row ${item.checked ? 'done' : ''}">
        <button type="submit" class="check">${item.checked ? '☑' : '☐'}</button>
        <span class="label">${this.escape(item.item)}${qty}</span>
      </form>
    `;
  }

  private renderTaskRow(task: TaskResponseDto, nameById: Map<number, string>): string {
    const assigneeName = task.assigned_to_user_id ? nameById.get(task.assigned_to_user_id) : undefined;
    const assignee = assigneeName ? ` <em>(${this.escape(assigneeName)})</em>` : '';
    return `
      <form method="post" action="/portal/tasks/${task.id}/toggle" class="row ${task.completed ? 'done' : ''}">
        <button type="submit" class="check">${task.completed ? '☑' : '☐'}</button>
        <span class="label">${this.escape(task.title)}${assignee}</span>
      </form>
    `;
  }

  private escape(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private htmlShell(body: string): string {
    return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>NFC Home</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: #f5f7fa;
    color: #1a1a1a;
    padding: 24px 16px;
  }
  .card { max-width: 420px; margin: 40px auto; text-align: center; }
  .emoji { font-size: 64px; margin-bottom: 16px; }
  h1 { font-size: 26px; margin: 0 0 16px; }
  h2 { font-size: 18px; margin: 0 0 8px; }
  .picks { display: flex; flex-direction: column; gap: 10px; margin-top: 20px; }
  .pick {
    display: block;
    padding: 14px;
    background: white;
    border-radius: 12px;
    text-decoration: none;
    color: #1a1a1a;
    font-size: 18px;
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  }
  .wrap { max-width: 480px; margin: 0 auto; }
  section { background: white; border-radius: 12px; padding: 16px; margin-bottom: 16px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
  .row { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid #eee; margin: 0; }
  .row:last-of-type { border-bottom: none; }
  .row.done .label { text-decoration: line-through; color: #999; }
  .check { border: none; background: none; font-size: 22px; cursor: pointer; padding: 0; line-height: 1; }
  .label { font-size: 16px; text-align: left; flex: 1; }
  .empty { color: #999; font-size: 14px; }
  .add-form { display: flex; gap: 8px; margin-top: 12px; }
  .add-form input[type="text"] { flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; }
  .add-form input[type="number"] { width: 56px; padding: 10px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; }
  .add-form button { padding: 10px 16px; border: none; border-radius: 8px; background: #2b6ef2; color: white; font-weight: 600; font-size: 18px; cursor: pointer; }
</style>
</head>
<body>
${body}
</body>
</html>`;
  }
}
