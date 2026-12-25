class SessionGuard:
    """Tracks what one session has touched, and stops the dangerous combination."""

    def __init__(self):
        self.untrusted = False  # Has read text an outsider could have written.
        self.private = False    # Has read private data.

    def check(self, reads_untrusted=False, reads_private=False, acts=False):
        untrusted = self.untrusted or reads_untrusted
        private = self.private or reads_private
        if acts and untrusted and private:
            return "needs approval"
        self.untrusted = untrusted
        self.private = private
        return "allow"
