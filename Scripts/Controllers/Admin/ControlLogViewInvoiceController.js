lssMvcApp.controllerProvider.register("ControlLogViewInvoiceCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();
        commonLssService.setTitle("Original Invoice");
        //$('#layoutHeader').hide(); //Hide the layout header.
        //$('#layoutFooter').hide(); //Hide the layout footer.
        //var url = window.location.hash;
        //var Querystring = url.substring(url.lastIndexOf('/') + 1);
        //$scope.ControlLogId = Querystring.split(",")[0];

        var params = commonLssService.getPopupParameters();
        $scope.ControlLogId = params.selectedControlLogId;

        $scope.Labels = commonLssService.getCurrentLabels();

        $scope.InvoiceDescription = $scope.Labels.InvoiceDescription1 + " " + $scope.ControlLogId + " " + $scope.Labels.InvoiceDescription2;

        var profileData = localStorageService.get("userProfileData");
        var _envId = profileData.EnvId;
        var _employeeId = profileData.EmployeeId;
        //$scope.TitleDescription = $scope.Labels.InvoiceDescription + ": ";
        $scope.isTextSelected = false;
        $scope.GetInvoiceDetails = function () {
            $http({
                method: 'GET',
                cache: false,
                url: GetCtrlLogViewInvoiceAPI,
                params: {
                    envId: _envId,
                    controlLogId: $scope.ControlLogId
                }
            }).success(function (data) {
                if (data === '<PRE id="currentObject" style="margin:3px"></PRE>')
                {
                    data = '<PRE id="currentObject" style="margin:3px">' + $scope.Labels.NoInvoiceTextMsg + '</PRE>';
                }
                
                    $("#editor").kendoEditor();
                    var editor = $("#editor").data("kendoEditor");
                    $('.k-editor-toolbar').hide();
                    editor.value(data);
                    $(editor.body).attr('contenteditable', false);
                
          
            }).error(function (data) {

            });
        }

        function onSelect(e) {
            var editor = $("#editor").data("kendoEditor");
            var obj = editor.getRange();
            if (obj.toString() !== "")
            {
                $scope.isTextSelected = true;
                $("#btnCopy").css("opacity", "1");
            }
            else
            {
                $scope.isTextSelected = false;
                $("#btnCopy").css("opacity", "0.5");
            }
                

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }

        $("#editor").kendoEditor({
            resizable: {
                content: false
            },
            select: onSelect
        });

        $scope.GetInvoiceDetails();

        $scope.CopyText = function () {
            var success = document.execCommand('copy');
        }
        $scope.CloseWindow = function () {
            window.parent.$("#dialogViewInvoice").data("kendoWindow").close();
        }

}]);