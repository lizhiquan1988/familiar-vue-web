<script>
const LoginFlag=localStorage.getItem('loginFlag') === null? false: localStorage.getItem('loginFlag');
const token=localStorage.getItem('token') === null? "": localStorage.getItem('token');
const userId=localStorage.getItem('userId') === null? "": localStorage.getItem('userId');
const adminFlag=localStorage.getItem('adminFlag') === null? "": localStorage.getItem('adminFlag');
  export default
  {
    LoginFlag,
    token,
    userId,
    adminFlag,
  }
</script>
