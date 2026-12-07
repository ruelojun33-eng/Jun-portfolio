document.addEventListener('DOMContentLoaded', () => {
    const apiUrl = 'api/feedback.php';
    const ratingForm = document.querySelector('#rating-form');
    const commentForm = document.querySelector('#comment-form');
    const discussionList = document.querySelector('#discussion-list');
    const discussionStatus = document.querySelector('#discussion-status');
    const ratingButtons = Array.from(document.querySelectorAll('.rating-choice'));
    let selectedRating = 0;
    let replyTarget = null;

    const setStatus = (message, isError = false) => {
        discussionStatus.textContent = message;
        discussionStatus.classList.toggle('is-error', isError);
    };

    const submitJson = async (payload) => {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const raw = await response.text();
        let result;

        try {
            result = raw ? JSON.parse(raw) : {};
        } catch (parseError) {
            throw new Error(
                `The server returned an invalid response (HTTP ${response.status}). Check api/feedback.php and the PHP error log.`
            );
        }

        if (!response.ok) {
            throw new Error(result.error || `Request failed (HTTP ${response.status}).`);
        }

        return result;
    };

    const makeComment = (comment, isReply = false) => {
        const article = document.createElement('article');
        article.className = isReply ? 'discussion-comment discussion-reply' : 'discussion-comment';

        const header = document.createElement('div');
        header.className = 'discussion-comment-header';
        const author = document.createElement('strong');
        author.textContent = comment.name;
        const date = document.createElement('time');
        const parsedDate = new Date(`${comment.createdAt.replace(' ', 'T')}Z`);
        if (!Number.isNaN(parsedDate.getTime())) {
            date.dateTime = parsedDate.toISOString();
            date.textContent = parsedDate.toLocaleString();
        }
        header.append(author, date);

        const message = document.createElement('p');
        message.textContent = comment.message;
        article.append(header, message);

        if (!isReply) {
            const replyButton = document.createElement('button');
            replyButton.type = 'button';
            replyButton.className = 'discussion-reply-button';
            replyButton.textContent = 'Reply';
            replyButton.addEventListener('click', () => showReplyForm(article, comment));
            article.append(replyButton);

            if (comment.replies.length) {
                const replies = document.createElement('div');
                replies.className = 'discussion-replies';
                comment.replies.forEach((reply) => replies.append(makeComment(reply, true)));
                article.append(replies);
            }
        }

        return article;
    };

    const showReplyForm = (commentElement, comment) => {
        const existingForm = discussionList.querySelector('.reply-form');
        if (existingForm) existingForm.remove();

        if (replyTarget === comment.id) {
            replyTarget = null;
            return;
        }
        replyTarget = comment.id;

        const form = document.createElement('form');
        form.className = 'community-form reply-form';
        const nameLabel = document.createElement('label');
        nameLabel.textContent = 'Name';
        const name = document.createElement('input');
        name.type = 'text';
        name.name = 'name';
        name.maxLength = 50;
        name.autocomplete = 'name';
        name.required = true;
        nameLabel.append(name);

        const messageLabel = document.createElement('label');
        messageLabel.textContent = 'Reply';
        const message = document.createElement('textarea');
        message.name = 'message';
        message.rows = 3;
        message.maxLength = 1200;
        message.required = true;
        messageLabel.append(message);

        const actions = document.createElement('div');
        actions.className = 'reply-form-actions';
        const send = document.createElement('button');
        send.type = 'submit';
        send.className = 'btn btn-primary community-submit';
        send.textContent = 'Post reply';
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.className = 'discussion-reply-button';
        cancel.textContent = 'Cancel';
        cancel.addEventListener('click', () => {
            replyTarget = null;
            form.remove();
        });
        actions.append(send, cancel);

        form.append(nameLabel, messageLabel, actions);
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            send.disabled = true;
            setStatus('Posting your reply…');
            try {
                await submitJson({
                    action: 'comment',
                    name: name.value,
                    message: message.value,
                    parentId: comment.id
                });
                replyTarget = null;
                await loadDiscussion();
                setStatus('Your reply has been posted.');
            } catch (error) {
                setStatus(error.message, true);
                send.disabled = false;
            }
        });

        commentElement.append(form);
        name.focus();
    };

    const loadDiscussion = async () => {
        discussionStatus.textContent = 'Loading comments…';
        const response = await fetch(apiUrl, { headers: { Accept: 'application/json' } });
        const raw = await response.text();
        let data;

        try {
            data = raw ? JSON.parse(raw) : {};
        } catch (parseError) {
            throw new Error(
                `The server returned an invalid response (HTTP ${response.status}). Check api/feedback.php.`
            );
        }

        if (!response.ok) {
            throw new Error(data.error || `Comments could not be loaded (HTTP ${response.status}).`);
        }

        document.querySelector('#average-rating').textContent = data.rating.average === null
            ? '—'
            : Number(data.rating.average).toFixed(1);
        document.querySelector('#rating-count').textContent =
            `${data.rating.count} ${data.rating.count === 1 ? 'rating' : 'ratings'}`;

        selectedRating = data.rating.yourRating || 0;
        ratingButtons.forEach((button) => {
            const isSelected = Number(button.dataset.rating) <= selectedRating;
            button.classList.toggle('is-selected', isSelected);
            button.setAttribute('aria-pressed', String(Number(button.dataset.rating) === selectedRating));
        });

        discussionList.replaceChildren(...data.comments.map((comment) => makeComment(comment)));
        const count = data.comments.reduce(
            (total, comment) => total + 1 + comment.replies.length,
            0
        );
        document.querySelector('#discussion-count').textContent =
            `${count} ${count === 1 ? 'comment' : 'comments'}`;
        discussionStatus.textContent = count ? '' : 'No comments yet. Start the conversation.';
    };

    ratingButtons.forEach((button) => {
        button.addEventListener('click', () => {
            selectedRating = Number(button.dataset.rating);
            ratingButtons.forEach((choice) => {
                choice.classList.toggle('is-selected', Number(choice.dataset.rating) <= selectedRating);
                choice.setAttribute('aria-pressed', String(choice === button));
            });
        });
    });

    ratingForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!selectedRating) {
            setStatus('Choose a star rating before submitting.', true);
            return;
        }

        const submit = ratingForm.querySelector('[type="submit"]');
        submit.disabled = true;
        setStatus('Saving your rating…');
        try {
            await submitJson({ action: 'rate', rating: selectedRating });
            await loadDiscussion();
            setStatus('Thanks for rating the portfolio.');
        } catch (error) {
            setStatus(error.message, true);
        } finally {
            submit.disabled = false;
        }
    });

    commentForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const formData = new FormData(commentForm);
        const submit = commentForm.querySelector('[type="submit"]');
        submit.disabled = true;
        setStatus('Posting your comment…');
        try {
            await submitJson({
                action: 'comment',
                name: formData.get('name'),
                message: formData.get('message'),
                website: formData.get('website'),
                parentId: null
            });
            commentForm.reset();
            await loadDiscussion();
            setStatus('Your comment has been posted.');
        } catch (error) {
            setStatus(error.message, true);
        } finally {
            submit.disabled = false;
        }
    });

    loadDiscussion().catch((error) => {
        setStatus(error.message, true);
        document.querySelector('#rating-count').textContent = 'Ratings unavailable';
    });
});
