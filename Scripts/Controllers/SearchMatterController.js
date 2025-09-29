lssMvcApp.controllerProvider.register("SearchMatterCtrl", ['$scope', 'commonLssService', function ($scope, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Search Matter");
    $scope.value1 = {
        name: 'E'
    };

    $scope.$watch('value1.name', function (newValue, oldValue) {
        localStorageService.add("TPERadio", newValue);
    });

    commonLssService.setTitle("Search Matter");
    $scope.Labels = commonLssService.getCurrentLabels();

    var matterId = 0;
    var matterName = "";
    var claimNumber = "";
    var profileData = localStorageService.get("userProfileData");
    var includeMyMatter = "Y";
    var isFindClicked = false;

    $scope.Open = function () {
        $('#matterGrid').hide();
        $('#alertmsg').show();
        $("#BeginsWith").prop("disabled", true).addClass("k-state-disabled");
        $("#Contains").prop("disabled", true).addClass("k-state-disabled");
        $("#searchText").val("");

        $scope.matterGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Search Grid Export', 'matterGrid'));
        $scope.sourceMatterGrid = new kendo.data.DataSource({
            transport: {
                read: {
                    url: getMattersForTPEAPI
                },
                parameterMap: function (data, type) {
                    if (type === "read") {
                        if (isFindClicked === true) {
                            $scope.iFirstRow = 0;
                            $scope.iLastRow = data.take;
                            isFindClicked = false;
                        }
                        else {
                            $scope.iFirstRow = data.skip + 1;
                            $scope.iLastRow = data.skip + data.take;
                        }
                    }

                    return $scope.takeGridData();
                }
            },
            pageSize: $scope.matterGridOptions.pageable.pageSize,
            serverPaging: true,
            schema: {
                data: "MatterList",
                model: {
                    id: "MatterId",
                    fields: {
                        MatterId: { editable: false, nullable: false, type: "number" },
                        MatterName: { editable: false, nullable: false },
                        ClaimNumber: { editable: false, nullable: true }
                    }
                },
                total: "TotalRows"
            }
        });

        $scope.takeGridData = function () {
            var radioValue = (localStorageService.get("TPERadio"))
            matterId = 0;
            matterName = "";
            claimNumber = "";
            var searchByType = $('#searchByComboBox').data("kendoComboBox").value();
            var searchText = $("#searchText").val();

            if (typeof searchText === 'undefined' || searchText === "") searchText = ""; else searchText = searchText;

            if (searchText === "")
                matterName = "%%";

            if (searchByType == "1") {
                if (searchText == null || searchText == "") matterId = 0;
                else {
                    if (searchText !== "" && radioValue === 'C')
                        matterId = "%" + searchText + "%";
                    else if (searchText !== "" && radioValue === 'B')
                        matterId = searchText + "%";
                    else if (searchText !== "" && radioValue === 'E')
                        matterId = searchText;
                }
            }
            else if (searchByType == "2") {
                if (searchText == null || searchText == "") matterName = ""; else {
                    if (searchText !== "" && radioValue === 'C')
                        matterName = "%" + searchText + "%";
                    else if (searchText !== "" && radioValue === 'B')
                        matterName = searchText + "%";
                    else if (searchText !== "" && radioValue === 'E')
                        matterName = searchText;
                }
            }
            else {
                if (searchText == null || searchText == "") claimNumber = ""; else {
                    if (searchText !== "" && radioValue === 'C')
                        claimNumber = "%" + searchText + "%";
                    else if (searchText !== "" && radioValue === 'B')
                        claimNumber = searchText + "%";
                    else if (searchText !== "" && radioValue === 'E')
                        claimNumber = searchText;
                }

            }

            if (profileData.UserGroupCode === "ADMINISTRATOR")
                includeMyMatter = "N";

            return {
                iEnvId: profileData.EnvId,
                iEmpId: profileData.EmployeeId,
                CompanyID: profileData.CompanyId,
                MatterId: matterId,
                MatterName: matterName,
                ClaimNumber: claimNumber,
                iFirstRow: $scope.iFirstRow,
                iLastRow: $scope.iLastRow,
                UserGroupCd: profileData.UserGroupCode,
                include_my_matter: includeMyMatter
            };
        }

        $scope.matterGridOptions.dataSource = $scope.sourceMatterGrid;

        $scope.matterGridOptions.autoBind = false;

        $scope.matterGridOptions.columns = [{
            field: "MatterId",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            title: $scope.Labels.lblMatterid,
        }, {
            field: "MatterName",
            title: $scope.Labels.lblMatterName,
        }, {
            field: "ClaimNumber",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            title: $scope.Labels.lblclaim,
        }, {
            command:
            {
                name: "Assign",
                text: "",
                iconClass: "mdi mdicolor2 mdi-account mdi-18x",
                click: function (e) {
                    e.preventDefault();
                    console.log("Assign()");
                    // e.target is the DOM element representing the button
                    var tr = $(e.target).closest("tr"); // get the current table row (tr)
                    // get the data bound to the current table row
                    var data = this.dataItem(tr);
                    $scope.$emit('matter-assigned', data);
                }
            }
        }];
        $scope.matterGrid = $('#matterGrid').kendoGrid().data("kendoGrid");
        if ($scope.matterGrid != undefined) {
            $scope.matterGrid.setOptions($scope.matterGridOptions);
        }

        $('#searchMatterBtn').kendoButton({
            click: function (e) {
                e.preventDefault();
                if (SMValidator.validate()) {
                    $('#alertmsg').hide();
                    $('#matterGrid').show();
                    isFindClicked = true;
                    $scope.matterGrid.dataSource.read();
                }
                else {
                    $('#alertmsg').show();
                    $('#matterGrid').hide();
                }
            }
        });

        var SMValidator = $("#searchMatterWindow").kendoValidator({
            rules: {
                customRule1: function (input) {

                    var searchByType = $('#searchByComboBox').data("kendoComboBox").value();
                    var searchText = $("#searchText").val();
                    var isValidMatterId = new RegExp('^\\d+$');

                    if (input.is("[name=searchText]") && searchByType == "1") {
                        if (typeof searchText == null || searchText == "") return true;
                        else return isValidMatterId.test(searchText);
                    }

                    return true;
                }
            },
            messages: {
                customRule1: "Matter id must be a number",
            }
        }).data("kendoValidator");
    }

    $scope.ClearDetails = function () {
        $('#matterGrid').hide();
        $('#alertmsg').show();
        $("#searchByComboBox").data("kendoComboBox").value(1);
        $("#BeginsWith").prop("disabled", true).addClass("k-state-disabled");
        $("#Contains").prop("disabled", true).addClass("k-state-disabled");
        $scope.value1.name = 'E';
        $("#searchText").val("");
        SMValidator.validate();
    };

    $scope.SearchByComboBoxOnChange = function () {
        var SearchByComboBox = $('#searchByComboBox').data("kendoComboBox");
        if (SearchByComboBox.value() === "1") {
            $scope.value1.name = 'E';
            $("#BeginsWith").prop("disabled", true).addClass("k-state-disabled");
            $("#Contains").prop("disabled", true).addClass("k-state-disabled");
        }
        else {
            $scope.value1.name = 'B';
            $("#BeginsWith").prop("disabled", false).removeClass("k-state-disabled");
            $("#Contains").prop("disabled", false).removeClass("k-state-disabled");
        }
    };
}]);