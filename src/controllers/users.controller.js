import { pageLinks } from '../utils/query.js';

export class UsersController {
  constructor(usersService) {
    this.usersService = usersService;
  }

  list = async (req, res) => {
    const { data, meta } = await this.usersService.list(req.query);
    res.json({ data, meta, links: pageLinks(req, meta) });
  };

  getById = async (req, res) => {
    const user = await this.usersService.getById(req.params.id);
    res.json({ data: user });
  };

  create = async (req, res) => {
    const user = await this.usersService.create(req.body);

    res.status(201)
      .location(`${req.baseUrl}/${user.id}`)
      .json({ data: user });
  };

  update = async (req, res) => {
    const user = await this.usersService.update(
      req.params.id,
      req.body
    );

    res.json({ data: user });
  };

  changeRole = async (req, res) => {
    const user = await this.usersService.changeRole(
      req.params.id,
      req.body.role
    );

    res.json({ data: user });
  };

  remove = async (req, res) => {
    await this.usersService.remove(req.params.id);
    res.status(204).end();
  };
}