lssMvcApp.controllerProvider.register("TrackCodeCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Track Code");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmTrackCode) != 'undefined')
            confirmLeavePage(event, $scope.frmTrackCode.$dirty, commonLssService.getTarget())
    });

    // $('#layoutHeader').hide(); //Hide the layout header.
    // $('#layoutFooter').hide(); //Hide the layout footer.

    //$scope.Labels = GetScreenLocalizationLabels("TrackCode");
    $scope.Labels = commonLssService.getCurrentLabels();
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var appliedTrackCode;
    if (localStorageService.get("AppliedTrkCodeAry") != null)
        appliedTrackCode = localStorageService.get("AppliedTrkCodeAry")

    //var url = window.location.hash;
    //var QueryStringValues = url.substring(url.lastIndexOf('/') + 1);
    //$scope.ParentScreen = QueryStringValues.split(",")[0];
    //var _currentInvoiceId = QueryStringValues.split(",")[1];
    //var matterId = QueryStringValues.split(",")[2];
    var data = [];
    var params = commonLssService.getPopupParameters();
    if (params != undefined) {
        $scope.ParentScreen = params.LineItems;
        var _currentInvoiceId = params.InvId;
        var matterId = params.MatId;
    }
    localStorageService.add("SelectedTrkCodes", null);
    $scope.PhaseCode = localStorageService.get("invPhaseCode");
    $scope.TrackCode = true;
    $scope.checkBoxes = [];
    $scope.ShowNewBtn = ($scope.ParentScreen !== "GlobalUpdate");

    $scope.mainGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Track Code Grid Export', 'trackgrid'));

    // Track Code List Grid
    $scope.mainGridOptions.dataSource = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getTrackCodeAPI,
                    data: {
                        envId: Env,
                        invoiceIds: _currentInvoiceId
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        },
        pageSize: $scope.mainGridOptions.pageable.pageSize,
        serverPaging: true,
        serverFiltering: true,
        schema: {
            model: {
                id: "TrackId",
                fields: {
                    TrackId: { editable: false, nullable: false },
                    TrackCd: { editable: false, nullable: false },
                    TrackCdDesc: { editable: false, nullable: false },
                }
            }
        }

    };

    $scope.mainGridOptions.autobind = true;
    $scope.mainGridOptions.scrollable = true;
    $scope.mainGridOptions.sortable = true;
    $scope.mainGridOptions.selectable = true;
    $scope.mainGridOptions.dataBound = trackGrid;

    $scope.mainGridOptions.columns = [
                 { template: $("#CheckBoxTrk").html(), title: " " },
                 { field: "TrackCd", title: $scope.Labels.Code },
                 { field: "TrackCdDesc", template: $("#Description").html(), title: $scope.Labels.Description }

    ];

    function trackGrid(kendoEvent) {
        commonLssService.CheckGrid('LSS Track Code Grid Export', 'trackgrid');
        var length = kendoEvent.sender.dataSource._data.length;
        var dataAll = kendoEvent.sender.dataSource._data;
        //Below function will be used to disable checkbox of already applied TrackCode during integration with different screens
        if (appliedTrackCode != null && appliedTrackCode.length > 0) {
            for (var i = 0; i < length; i++) {
                var TrackCode = dataAll[i].TrackCd;
                for (var j = 0; j < appliedTrackCode.length; j++) {
                    if (TrackCode === appliedTrackCode[j]) {
                        $("#" + TrackCode).prop("disabled", true);
                        $("#" + TrackCode).prop("checked", true);
                        if ($scope.ParentScreen !== "GlobalUpdate")
                            data.push(dataAll[i]);
                    }

                }
            }
        }

        if ($scope.editTrackId != 'undefined' || $scope.editTrackId != 0) {
            $("input[name='" + $scope.editTrackId + "']").prop("checked", true);
        }

        $scope.editTrackId = 0;

        var view = this.dataSource.view();
        for (var i = 0; i < view.length; i++) {
            if (checkedIds[view[i].TrackId]) {
                this.tbody.find("tr[data-uid='" + view[i].uid + "']")

                .find(".checkbox")
                .prop("checked", true);
            }
        }

    }

    var checkedIds = {};

    $scope.change = function (dataItem, status, trackId, trackCd, description) {
        checkedIds[dataItem.TrackId] = status;
        if (!status) {
            data = $.grep(data, function (item, index) {
                return (item.TrackCd !== trackCd);
            });
        }
        if (status) {
            data.push(dataItem);
        }
    }

    $scope.Apply = function () {
        if (data.length == 0)
            bootbox.alert({ message: $scope.Labels.NoTrackCodeMsg, title: $scope.Labels.LegalSolutionsSuite });
        else if (data.length > 1 && $scope.ParentScreen == "GlobalUpdate")
            bootbox.alert({ message: $scope.Labels.OneTrackCodeMsg, title: $scope.Labels.LegalSolutionsSuite });
        else {
            localStorageService.add("SelectedTrkCodes", data);
            if ($scope.ParentScreen == "GlobalUpdate")
                window.parent.$("#dialogTrackCode1").data("kendoWindow").close();
            else
                window.parent.$("#dialogTrackCode").data("kendoWindow").close();
        }
    }

    $scope.Cancel = function () {
        if ($scope.ParentScreen == "GlobalUpdate")
            window.parent.$("#dialogTrackCode1").data("kendoWindow").close();
        else
            window.parent.$("#dialogTrackCode").data("kendoWindow").close();
    }


    $scope.New = function () {
        //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/CreateNewTrackCode/0,0,0," + matterId + "," + _currentInvoiceId;
        //showInModalWindow($("#dialogNewTrackCode"), "New Track Code", _url, $(window).width() - 250 + "px", $(window).height() - 170 + "px", null, $scope.NewTrackCodeClose);
        var params = {
            "trackcode": "0", "trackcodeCd": 0, "description": "", "MatterId": matterId, "InvoiceId": _currentInvoiceId
        };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/NewTrackCode.html?POPUP=true";
        if ($scope.ParentScreen == "UnblockLineItems") {
            commonLssService.showInModalWindow($("#unblockNewTrackCode"), $scope.dialogNewTrackCode, "New Track Code", _url, $(window).width() - 250 + "px", $(window).height() - 170 + "px", null, $scope.NewTrackCodeClose);
        }
        else {
            commonLssService.showInModalWindow($("#dialogNewTrackCode"), $scope.dialogNewTrackCode, "New Track Code", _url, $(window).width() - 250 + "px", $(window).height() - 170 + "px", null, $scope.NewTrackCodeClose);
        }
    }

    $scope.editTrackCode = function (trackId, trackCd, description) {
        //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/CreateNewTrackCode/" + trackId + "," + trackCd.replace(/[.]/g, '~') + "," + $.trim(description.split("-")[1]) + "," + matterId + "," + _currentInvoiceId;
        //showInModalWindow($("#dialogNewTrackCode"), "Edit Track Code", _url, $(window).width() - 250 + "px", $(window).height() - 170 + "px", null, $scope.NewTrackCodeClose);
        localStorageService.add("TrackDesc", $.trim(description.split("-")[1]));
        var params = {
            "trackcode": trackId, "trackcodeCd": trackCd.replace(/[.]/g, '~'), "description": $.trim(description.split("-")[1]), "MatterId": matterId, "InvoiceId": _currentInvoiceId
        };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/NewTrackCode.html?POPUP=true";
        if ($scope.ParentScreen == "UnblockLineItems") {
            commonLssService.showInModalWindow($("#unblockNewTrackCode"), $scope.dialogNewTrackCode, "Edit Track Code", _url, $(window).width() - 250 + "px", $(window).height() - 170 + "px", null, $scope.NewTrackCodeClose);
        }
        else {
            commonLssService.showInModalWindow($("#dialogNewTrackCode"), $scope.dialogNewTrackCode, "Edit Track Code", _url, $(window).width() - 250 + "px", $(window).height() - 170 + "px", null, $scope.NewTrackCodeClose);
        }

    }

    $scope.NewTrackCodeClose = function () {
        $scope.editTrackId = localStorageService.get("EditedTrackId");
        var trackcode = $('#trackgrid').data('kendoGrid').dataSource;
        trackcode.read();
        $("#dialogNewTrackCode").data("kendoWindow").close();
        if ($scope.ParentScreen == "UnblockLineItems") {
            if ($("#unblockNewTrackCode") !== undefined && $("#unblockNewTrackCode").data("kendoWindow")) {
                var dialog = $("#unblockNewTrackCode").data("kendoWindow");
                dialog.destroy();
                $("<div id='unblockNewTrackCode'></div>").insertAfter("#dialogTemp");
            }
        }
    }


}]);