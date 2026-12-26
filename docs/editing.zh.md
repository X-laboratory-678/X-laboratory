# X-Laboratory 官网改稿指南

[打开网站编辑页](https://x-laboratory-678.github.io/X-laboratory/admin/) · [中文官网](https://x-laboratory-678.github.io/X-laboratory/zh/) · [英文官网](https://x-laboratory-678.github.io/X-laboratory/)

## 第一次改个人资料

1. 打开编辑页，选 **修改已有内容 → 成员资料**，搜索自己的中文名或英文名。如果收到了个人填写链接，打开后直接开始改。
2. 修改个人简介、研究方向或公开联系方式。每项研究方向单独写一行，成员列表显示前三项。点 **English** 可以填写英文版。中英文共用的邮箱和主页填一次即可。
3. 看右侧的文字预览。手机上点底部的 **预览** 就能跳过去，点预览里的文字可以回到对应的输入框。
4. 点 **核对并交稿**。逐项对照原文与改动，检查中英文姓名、单位和链接。
5. 点 **复制改稿链接**，把链接发给网站维护者。稿件较长时点 **下载改稿文件**，将下载的文件发给维护者。收到链接或文件的人能读到其中的内容，请只填写准备公开的资料。

改稿可以免登录完成。关闭页面后，用原来的浏览器和设备再次打开同一条目可以继续填写。共用电脑上，确认已交稿后点 **还原** 清除本机草稿。

## 选对入口

| 你想做什么 | 从哪里开始 |
| --- | --- |
| 让同学自己填资料 | 在 **成员资料** 选中对方，点 **复制填写链接**。该链接只定位条目，包含你改动的链接需从 **核对并交稿** 获取。 |
| 加入新成员 | [新增成员](https://x-laboratory-678.github.io/X-laboratory/admin/#new=people)，选成员类别并填中英文姓名 |
| 发布一条动态 | [新增动态](https://x-laboratory-678.github.io/X-laboratory/admin/#new=news)，选日期和类别，填写中英文标题、摘要和正文。学术活动也会出现在活动页。 |
| 收录一篇论文 | [新增论文](https://x-laboratory-678.github.io/X-laboratory/admin/#new=publications)，按论文署名顺序每行输入一位作者。填写 DOI 或论文链接，月份不确定时留空。 |
| 更新首页介绍或提示栏 | [编辑首页](https://x-laboratory-678.github.io/X-laboratory/admin/#edit=home/home)，切换语言分别填写。近期动态由已发布的动态和论文生成。 |
| 调整申请说明或来访介绍 | [加入我们](https://x-laboratory-678.github.io/X-laboratory/admin/#edit=join/join) · [研究生招生](https://x-laboratory-678.github.io/X-laboratory/admin/#edit=admissions/admissions) · [联系方式](https://x-laboratory-678.github.io/X-laboratory/admin/#edit=contact/contact) |
| 更新科研项目或研究方向 | 选 **修改已有内容**，在栏目里选 **科研项目** 或 **研究方向**，再选择条目。 |

## 维护者收稿与发布

1. 打开收到的改稿链接。收到文件时，在编辑页点 **导入改稿**，选择文件后点 **读取并核对**。
2. 检查每一处修改。有问题时点 **返回编辑**，改好再点 **核对并交稿**。请先核对来源、署名和照片使用许可。
3. 点 **复制发布内容**，再点 **打开 Pages CMS**。使用受邀邮箱或有管理权限的 GitHub 账号登录，确认打开的是 [X-laboratory 的 main 分支](https://app.pagescms.org/github/X-laboratory-678/X-laboratory/main)。
4. 在左栏点 **发布改稿**，粘贴刚才复制的发布内容，点 **检查并发布**。系统会检查版本、中英文资料和生成的网页。通过后自动更新官网。
5. 在 [发布记录](https://github.com/X-laboratory-678/X-laboratory/actions/workflows/pages-cms-content.yml) 查看结果。成功后打开中英文页面，确认目录、详情页和链接均已更新。

如果提示官网已更新，请先查看最新内容，再把仍需保留的改动填入新版表单。过期的本机草稿可在 **查看旧稿** 中对照。打开收到的旧链接时，请原作者在最新资料上重新核对后交稿。

## 固定编辑与照片

- **偶尔帮忙的同学** 使用填写链接即可。填写和改稿链接都不会授予发布权限。
- **长期负责网站的编辑** 可由管理者在 [Pages CMS](https://app.pagescms.org/github/X-laboratory-678/X-laboratory/main) 打开 **Collaborators → Invite collaborator** 并填写邮箱。对方用受邀邮箱登录，无需 GitHub 账号。默认协作者可编辑所有分支上配置开放的内容、管理开放的媒体并执行可用操作。托管版可用 Pro 的角色功能细分权限。参见[邀请协作者](https://pagescms.org/docs/guides/collaborators/)与[角色权限](https://pagescms.org/docs/guides/roles/)。
- **更换头像** 由受邀编辑打开 [人员](https://app.pagescms.org/github/X-laboratory-678/X-laboratory/main/collection/people)，找到对应成员，在 **新头像（上传）** 中上传图片。中英文条目选同一张图，分别填 **头像说明** 并保存。已发布条目在主分支每次保存都会触发检查，请完成两种语言的更新并确认最后一次部署成功。
- **论文作者关联、成员年级和校友归档** 可在 Pages CMS 的详细表单中维护。需要新增 BibTeX 文件时，请将引文文件一并交给网站管理者。实验室公共邮箱、电话、地址和地图位置由网站管理者统一维护。个人资料公开邮箱可在改稿页修改。

[查看详细发布与维护说明](cms-setup.md)
