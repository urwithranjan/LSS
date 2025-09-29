
lssMvcApp.controllerProvider.register("InvoiceDetailsCtrl", ['$scope', 'commonLssService', function ($scope, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Invoice Details");

    var InvIds;
    var window;

    $scope.Open = function (invoiceIds, envId) {
        InvIds = invoiceIds;
        _envID = envId;

        ViewInvoice(InvIds);

        function ViewInvoice(invoiceId) {
            if (invoiceId != null) {
                var InvoiceData = $.ajax({
                    url: GetMatterInvoiceDataAPI,
                    data: {
                        iEnvId: _envID,
                        iInvoiceId: invoiceId
                    },
                    dataType: "json",
                    async: false,
                });
                ViewInvoiceData(InvoiceData.responseJSON);
            }
        };

        function ViewInvoiceData(data) {
            $("#regTitle").html(data);
            $('#regTitle').blur();
            $("#regTitle").focus();
            $("#currentObject").addClass("container-fluid k-widget");
        };
    }






}]);